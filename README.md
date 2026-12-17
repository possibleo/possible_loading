# possible_loading

![possible_loading](docs/preview.jpg)

A loading screen for FiveM, built to match possible_multicharacter. Works on QBox, QBCore, ESX and standalone.

- Background slideshow or video
- Real load progress, step by step
- Announcements from your Discord channels, or from the config
- Music player with a track list
- Logo, player count, keybinds, links and a rules panel
- English, German, Spanish and French

## Install

1. Download the latest release and drop `possible_loading` into your resources.
2. Stop any other loading screen.
3. Add `ensure possible_loading` to `server.cfg`.
4. Edit `config/config.lua`, and put your own backgrounds, logo and music in `media/`.

The screen stays up until your multicharacter closes it. If nothing does, it closes when the player spawns, or
`ShutdownFallback` seconds after joining.

## Discord announcements

1. Create a bot at [discord.com/developers](https://discord.com/developers/applications) and turn on
   **Message Content Intent**.
2. Invite it with **View Channel** and **Read Message History** in the channels to show.
3. Add the token to `server.cfg`. Use `set`: `setr` and `sets` would expose it.

   ```cfg
   set possible_loading:discordToken "your-bot-token"
   ```

4. List the channel ids under `Discord.Channels` in the config.

Posts refresh every `Refresh` seconds (60 minimum), up to 10 at a time. Without Discord, the `News` posts are shown.

## Language

```cfg
set possible_loading:locale "de"
```

Strings live in `locales/*.json`.

## Building from source

```sh
cd web && pnpm i && pnpm build
```

`pnpm start` previews the screen in a browser with a simulated load.

## License

MIT. The included music is CC0, see `media/music/CREDITS.md`.
