<?php

return [

    'default' => 'local',

    'disks' => [
        'local' => [
            'driver' => 'local',
            'root' => storage_path('app/private'),
            // This API has no files to give away, so it needs no file routes.
            'serve' => false,
        ],
    ],

];
