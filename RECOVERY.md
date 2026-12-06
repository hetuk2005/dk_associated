# Installing this update

The working project was restored to the writable original project folder because this chat cannot write to the Desktop copy.

To update your Desktop project, extract this archive into that folder and replace matching files. Keep your existing .git folder, private .env files and data. This archive contains source and edited portraits, and excludes node_modules, dist, Git history, private configuration and runtime customer data.

Run npm ci, then npm run dev. For production, run npm run build followed by npm run dev:server. Read README.md to activate email delivery; the destination is hetukp12@gmail.com and sending credentials still need configuration.
