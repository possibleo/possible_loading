local RESOURCE = GetCurrentResourceName()

---@param env? table globals the file may use; config files get none
local function loadLuaFile(path, env)
    local source = LoadResourceFile(RESOURCE, path)
    assert(source, ('possible_loading: %s is missing'):format(path))

    local chunk, err = load(source, ('@@%s/%s'):format(RESOURCE, path), 't', env or {})
    assert(chunk, err)

    return chunk()
end

local function readLocale(path)
    local raw = LoadResourceFile(RESOURCE, path)
    if not raw then return nil end

    local ok, dictionary = pcall(json.decode, raw)
    if ok and type(dictionary) == 'table' then return dictionary end

    print(('^3[possible_loading] %s is not valid JSON (%s); using English.^7'):format(path, tostring(dictionary)))
    return nil
end

local function loadLocale(locale)
    return readLocale(('locales/%s.json'):format(locale)) or readLocale('locales/en.json') or {}
end

local config = loadLuaFile('config/config.lua')
local Discord = loadLuaFile('server/discord.lua', _ENV)
local language = GetConvar('possible_loading:locale', config.Locale or 'en')
local locale = loadLocale(language)

-- Everything but the Discord section, which only the server uses.
local screenConfig = {}
for key, value in pairs(config) do
    if key ~= 'Discord' then screenConfig[key] = value end
end

local function onPlayerConnecting(name, _, deferrals)
    deferrals.handover({
        possible_loading = {
            config = screenConfig,
            locale = locale,
            language = language,
            discord = Discord.posts(),
            player = { name = name },
            server = {
                players = GetNumPlayerIndices(),
                maxPlayers = GetConvarInt('sv_maxclients', 48),
            },
        },
    })
end

AddEventHandler('playerConnecting', onPlayerConnecting)
Discord.start(config.Discord)
