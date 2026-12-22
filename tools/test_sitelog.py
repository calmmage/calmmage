import json

import sitelog


def test_event_survives_braces_in_its_own_text():
    event = {"id": "m1", "at": "2026-12-06T08:00:00.000Z", "what": "Unexpected token {"}
    human = 'site-event error FAIL / «Unexpected token { in {"a": 1}» [laptop abcd]'
    assert sitelog.split_event(f"{human} {json.dumps(event)}") == (human, event)
    assert sitelog.split_event(human) == (human, None)
