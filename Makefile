.PHONY: check check-floe check-mochi-tide

check: check-floe check-mochi-tide

check-floe:
	python3 -B Floe/tools/check.py

check-mochi-tide:
	test -s "Mochi Tide/build/Mochi Tide.gbc"
	node "Mochi Tide/art/check.cjs" --final
