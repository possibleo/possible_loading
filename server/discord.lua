-- The token is a server-only convar: config.lua is downloaded by every client.

local API = 'https://discord.com/api/v10'
local MAX_POSTS = 10
local MIN_REFRESH = 60

---@class DiscordPost
---@field id string
---@field channel string
---@field content string Discord markdown
---@field embedTitle? string
---@field embedDescription? string
---@field author string
---@field avatar? string
---@field timestamp string
---@field mentions table<string, string> user id -> name

local Discord = {}

---@type DiscordPost[]
local posts = {}
local warned = {}
---@type table<string, DiscordPost[]>
local lastGood = {}

local function warnOnce(channelId, message)
    if warned[channelId] == message then return end
    warned[channelId] = message
    print(('^3[possible_loading] Discord channel %s: %s^7'):format(channelId, message))
end

local function avatarUrl(author)
    if not author or not author.avatar then return nil end
    return ('https://cdn.discordapp.com/avatars/%s/%s.png?size=64'):format(author.id, author.avatar)
end

local function toPost(message, label)
    local embed = message.embeds and message.embeds[1]
    local content = message.content or ''
    local embedTitle = embed and embed.title
    local embedDescription = embed and embed.description

    if content == '' and not embedTitle and not embedDescription then return nil end

    local mentions = {}
    for _, user in ipairs(message.mentions or {}) do
        mentions[user.id] = user.global_name or user.username
    end

    local author = message.author or {}

    return {
        id = message.id,
        channel = label,
        content = content,
        embedTitle = embedTitle,
        embedDescription = embedDescription,
        author = author.global_name or author.username or '',
        avatar = avatarUrl(author),
        timestamp = message.timestamp,
        mentions = mentions,
    }
end

---@param done fun(list: DiscordPost[]?) nil when the channel couldn't be read
local function fetchChannel(channel, limit, token, done)
    local url = ('%s/channels/%s/messages?limit=%d'):format(API, channel.id, limit)

    PerformHttpRequest(url, function(status, body)
        local ok, messages = false, nil
        if status == 200 and body then ok, messages = pcall(json.decode, body) end

        if not ok or type(messages) ~= 'table' then
            local reason = status == 401 and 'the bot token is wrong'
                or status == 403 and 'the bot cannot see this channel (View Channel / Read Message History)'
                or status == 404 and 'no channel with this id'
                or status == 200 and 'Discord answered with something that is not a message list'
                or ('Discord answered %s'):format(status)
            warnOnce(channel.id, reason)
            return done(nil)
        end

        warned[channel.id] = nil

        local list = {}
        for _, message in ipairs(messages) do
            local post = toPost(message, channel.label or 'Discord')
            if post then list[#list + 1] = post end
        end

        done(list)
    end, 'GET', '', { Authorization = 'Bot ' .. token })
end

local function newestFirst(a, b)
    return a.timestamp > b.timestamp
end

local function refresh(channels, limit, token)
    local pending = #channels
    local merged = {}

    for i = 1, #channels do
        local channel = channels[i]

        fetchChannel(channel, limit, token, function(list)
            if list then lastGood[channel.id] = list else list = lastGood[channel.id] or {} end

            for j = 1, #list do merged[#merged + 1] = list[j] end
            pending = pending - 1

            if pending > 0 then return end

            table.sort(merged, newestFirst)
            posts = {}
            for k = 1, math.min(#merged, limit) do posts[k] = merged[k] end
        end)
    end
end

function Discord.start(config)
    if not config or type(config.Channels) ~= 'table' or #config.Channels == 0 then return end

    local token = GetConvar('possible_loading:discordToken', '')
    if token == '' then
        print('^3[possible_loading] Discord channels are configured but possible_loading:discordToken is not set; using config News instead.^7')
        return
    end

    local channels = {}
    for i, channel in ipairs(config.Channels) do
        channels[i] = { id = tostring(channel.id), label = channel.label }
    end

    local limit = math.min(MAX_POSTS, math.max(1, math.floor(tonumber(config.Limit) or 5)))
    local seconds = math.max(MIN_REFRESH, tonumber(config.Refresh) or 300)

    CreateThread(function()
        while true do
            refresh(channels, limit, token)
            Wait(seconds * 1000)
        end
    end)
end

function Discord.posts()
    return posts
end

return Discord
