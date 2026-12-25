"""Check the edited project's consistency with the board and run data."""
import hashlib
import json
from game import ROOT, LEVELS, board_script, positions, still
from solve import solve


def read(path):
    return json.loads(path.read_text())


def check_project():
    scenes = {}
    for path in (ROOT/'project/scenes').glob('*/scene.gbsres'):
        scene = read(path)
        scenes[scene['_index']] = (scene, path.parent)
    assert sorted(scenes) == list(range(11))
    total, moves = 0, 0
    for i, (scene, directory) in sorted(scenes.items()):
        if i in (0, 9, 10):
            events = still(9 if i == 0 else 1)
        else:
            level = LEVELS[i-1]
            rows = level['rows']
            path, states = solve(rows)
            assert path == level['solution'], scene['name']
            total += states
            moves += len(path)
            events = board_script(i, rows)
            actors = sorted((read(p) for p in (directory/'actors').glob('*.gbsres')),
                            key=lambda a: a['_index'])
            assert [(a['x'],a['y']) for a in actors] == [
                (1+2*(p%16),4+2*(p//16)) for p in positions(rows,'F')], scene['name']
        actual = [{k:e[k] for k in ('command','args')} for e in scene['script']]
        assert events == actual, scene['name']
    print(f'{len(scenes)} scenes, {total} reachable states, {moves} minimum slides')


def check_run():
    folder = ROOT/'playtest'
    run = read(folder/'run.json')
    rom = (ROOT/run['rom']).read_bytes()
    assert hashlib.sha256(rom).hexdigest() == run['sha256']
    current = run['initialFrames']
    for action in run['actions']:
        current += action['frames']
        assert action['frame'] == current
        if 'capture' in action:
            assert (folder/action['capture']).read_bytes().startswith(b'\x89PNG')
    for before, after in [('drift','undo'), ('drift','replay'), ('inlet','reset'),
                          ('inlet','wall'), ('earlyflag','twice')]:
        assert (folder/f'frames/{before}.png').read_bytes() == (folder/f'frames/{after}.png').read_bytes()
    print(f'Cartridge and capture log verified through frame {current}')


if __name__ == '__main__':
    check_project()
    check_run()
