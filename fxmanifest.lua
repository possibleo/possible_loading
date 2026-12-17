fx_version 'cerulean'
lua54 'yes'
game 'gta5'

name 'possible_loading'
author 'Possible'
description 'Possible Loading - a clean, modern loading screen with real load progress, news and music'
version '1.0.0'

loadscreen 'web/dist/browser/index.html'
loadscreen_cursor 'yes'
loadscreen_manual_shutdown 'yes'

server_script 'server/main.lua'
client_script 'client/main.lua'

files {
    'web/dist/browser/**/*',
    'config/config.lua',
    'media/**/*',
}
