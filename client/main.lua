-- Fallbacks for when no multicharacter closes the screen.

local RESOURCE = GetCurrentResourceName()
local FADE_MS = 400
local closed = false

local function loadFallbackSeconds()
    local source = LoadResourceFile(RESOURCE, 'config/config.lua')
    if not source then return 0 end

    local chunk = load(source, ('@@%s/config/config.lua'):format(RESOURCE), 't', {})
    if not chunk then return 0 end

    local ok, config = pcall(chunk)
    if not ok or type(config) ~= 'table' then return 0 end

    return tonumber(config.ShutdownFallback) or 0
end

local function shutdownWithFade()
    if closed then return end
    closed = true

    SendLoadingScreenMessage(json.encode({ eventName = 'possible_loading:fadeOut' }))
    Wait(FADE_MS)
    ShutdownLoadingScreen()
    ShutdownLoadingScreenNui()
end

AddEventHandler('playerSpawned', shutdownWithFade)
RegisterNetEvent('QBCore:Client:OnPlayerLoaded', shutdownWithFade)
RegisterNetEvent('esx:playerLoaded', shutdownWithFade)

CreateThread(function()
    local seconds = loadFallbackSeconds()
    if seconds <= 0 then return end

    while not NetworkIsSessionStarted() do
        Wait(250)
    end

    Wait(seconds * 1000)
    shutdownWithFade()
end)
