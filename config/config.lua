-- Media can be a URL or a file in media/, written as 'media/name.ext'. Apply changes with `restart possible_loading`.
return {
    -- en, de, es or fr. The convar possible_loading:locale overrides it.
    Locale = 'en',

    Branding = {
        Name = 'Possible Roleplay',
        Tagline = 'A serious roleplay community in Los Santos.',
        -- Shown 32px tall, up to 96px wide. false hides it.
        Logo = 'media/logo.png',
    },

    -- icon: 'discord', 'website', 'store', 'rules', 'tiktok', 'youtube', 'x' or 'instagram'.
    Links = {
        { label = 'Discord', icon = 'discord', url = 'https://discord.gg/yourserver' },
        { label = 'Store', icon = 'store', url = 'https://yourserver.tebex.io' },
        { label = 'Rules', icon = 'rules', url = 'https://yourserver.com/rules' },
    },

    -- Opened by the 'rules' link. Empty, and the link opens its url instead.
    Rules = {
        { title = 'Respect everyone', body = 'No harassment, hate speech or targeting anyone for real-life traits.' },
        { title = 'Stay in character', body = 'Keep out-of-character talk to /ooc and the Discord.' },
        { title = 'Value your life', body = 'Play as if your character has one life. Comply when you are outnumbered at gunpoint.' },
        { title = 'No metagaming', body = 'Only act on what your character learned in the city, never on streams or Discord.' },
        { title = 'No random deathmatch', body = 'Violence needs a roleplay reason and a chance for the other side to respond.' },
        { title = 'No exploiting', body = 'Report bugs to staff instead of using them. Cheats and mod menus are a permanent ban.' },
    },

    Background = {
        Type = 'images', -- 'images' (slideshow) or 'video'
        -- 1920x1080 or larger.
        Images = {
            'media/backgrounds/1.jpg',
            'media/backgrounds/2.jpg',
            'media/backgrounds/3.jpg',
            'media/backgrounds/4.jpg',
            'media/backgrounds/5.jpg',
        },
        Interval = 9, -- seconds per image
        Video = '',   -- 'media/background.webm' or a direct .mp4/.webm URL (always muted, loops)
        Dim = 0,      -- 0 to 1 (black)
    },

    -- See the README. The bot token goes in server.cfg, never here: this file is sent to players.
    Discord = {
        Channels = {
            -- { id = '123456789012345678', label = 'Announcements' },
            -- { id = '123456789012345679', label = 'Changelog' },
        },
        Limit = 4,      -- posts shown (newest across all channels, up to 10)
        Refresh = 300,  -- seconds between fetches (60 minimum)
    },

    -- Shown when there are no Discord posts. Interval applies to both.
    News = {
        Interval = 12, -- seconds per post, 0 to stop rotating
        Posts = {
            {
                tag = 'Update',
                date = '2026-12-08',
                title = 'Winter update is live',
                body = 'Snow across the state, new winter tyres at every mechanic, and the ice rink at Legion Square is open until January.',
            },
            {
                tag = 'Event',
                date = '2026-12-05',
                title = 'Street race series',
                body = 'Sign up at the Pillbox parking lot on Saturday at 20:00. Four rounds, $250,000 for the winner.',
            },
            {
                tag = 'Jobs',
                date = '2026-11-28',
                title = 'Trucking is hiring',
                body = 'New long-haul routes up to Paleto Bay, with better pay for night deliveries.',
            },
        },
    },

    -- category is optional: set it on the first bind of a group.
    Keybinds = {
        { keys = { 'F1' }, label = 'Phone', category = 'General' },
        { keys = { 'TAB' }, label = 'Inventory' },
        { keys = { 'T' }, label = 'Chat' },
        { keys = { 'F3' }, label = 'Emotes' },
        { keys = { 'L' }, label = 'Lock vehicle', category = 'Vehicle' },
        { keys = { 'Y' }, label = 'Engine' },
        { keys = { 'B' }, label = 'Seatbelt' },
        { keys = { 'X' }, label = 'Hands up', category = 'Social' },
        { keys = { 'Z' }, label = 'Voice range' },
        { keys = { 'F8' }, label = 'Console', category = 'Help' },
    },

    Music = {
        Enabled = true,
        Volume = 0.35, -- 0 to 1
        Shuffle = false,
        -- Only use music you have the rights to. The included tracks are CC0.
        Tracks = {
            { title = 'Keeping Cool', artist = 'Holizna', url = 'media/music/keeping-cool.mp3' },
            { title = 'Windows Down', artist = 'Holizna', url = 'media/music/windows-down.mp3' },
            { title = 'Laundry On The Wire', artist = 'Holizna', url = 'media/music/laundry-on-the-wire.mp3' },
            { title = '2 Hour Delay', artist = 'Holizna', url = 'media/music/2-hour-delay.mp3' },
            -- { title = 'Midnight Drive', artist = 'Your Artist', url = 'media/music/midnight-drive.mp3' },
        },
    },

    -- Hex. Empty keeps the default blue.
    Theme = {
        Primary = '',
    },

    -- Seconds after joining before the screen closes itself, if nothing else has. 0 turns it off.
    ShutdownFallback = 60,
}
