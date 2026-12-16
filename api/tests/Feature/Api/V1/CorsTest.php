<?php

test('cross-origin requests can read the Content-Disposition header', function () {
    $this->getJson('/api/v1/languages', ['Origin' => 'http://localhost:5173'])
        ->assertOk()
        ->assertHeader('Access-Control-Allow-Origin', '*')
        ->assertHeader('Access-Control-Expose-Headers', 'Content-Disposition');
});
