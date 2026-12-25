"""Check the Floe boards and print a shortest route through each one."""

import json
from collections import defaultdict, deque
from pathlib import Path


DIRECTIONS = {"R": (1, 0), "U": (0, -1), "L": (-1, 0), "D": (0, 1)}


def slide(ice, state, button):
    (x, y), fish = state
    dx, dy = DIRECTIONS[button]
    while (x + dx, y + dy) in ice:
        x += dx
        y += dy
        fish = fish - {(x, y)}
    return (x, y), fish


def solve(rows):
    if len(rows) != 7 or any(len(row) != 9 for row in rows):
        raise ValueError("Expected a 9 by 7 board")
    cells = defaultdict(set)
    for y, row in enumerate(rows):
        for x, tile in enumerate(row):
            if tile not in ".#PFG":
                raise ValueError(f"Unknown tile {tile!r}")
            cells[tile].add((x, y))
    if len(cells["P"]) != 1 or len(cells["G"]) != 1 or not 1 <= len(cells["F"]) <= 3:
        raise ValueError("Expected one penguin, one goal and one to three fish")

    ice = cells["."] | cells["P"] | cells["F"] | cells["G"]
    start = next(iter(cells["P"])), frozenset(cells["F"])
    finish = next(iter(cells["G"])), frozenset()
    # Breadth-first search counts slides, regardless of the distance covered.
    paths = {start: ""}
    incoming = defaultdict(set)
    queue = deque([start])
    while queue:
        state = queue.popleft()
        if state == finish:
            continue
        for button in DIRECTIONS:
            after = slide(ice, state, button)
            incoming[after].add(state)
            if after not in paths:
                paths[after] = paths[state] + button
                queue.append(after)
    if finish not in paths:
        raise ValueError("No winning route")

    # Walk the graph backward to catch moves that force a restart.
    can_win = {finish}
    queue.append(finish)
    while queue:
        for before in incoming[queue.popleft()]:
            if before not in can_win:
                can_win.add(before)
                queue.append(before)
    if len(can_win) != len(paths):
        raise ValueError(f"{len(paths) - len(can_win)} states require a restart")
    return paths[finish], len(paths)


if __name__ == "__main__":
    levels = json.loads(Path(__file__).with_name("levels.json").read_text())
    for number, level in enumerate(levels, 1):
        name = level["name"]
        route, count = solve(level["rows"])
        if level["solution"] != route:
            raise ValueError(f"{name} needs the shortest route {route}")
        print(f"{number}  {name:<8}  {len(route):2} slides  {route:<16} {count:3} states")
