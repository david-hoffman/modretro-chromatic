.PHONY: check check-floe check-mochi-tide check-deathwatch

check: check-floe check-mochi-tide check-deathwatch

check-deathwatch:
	python3 -B DeathwatchDeck/tools/check.py

check-floe:
	python3 -B Floe/tools/check.py

check-mochi-tide:
	test -s "Mochi Tide/build/Mochi Tide.gbc"
	node "Mochi Tide/art/check.cjs" --final
