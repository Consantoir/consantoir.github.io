# This site has moved

The recipes are now at **https://conorcooks.com/**, built from [conor-cooks](https://github.com/Consantoir/conor-cooks). Add and change recipes there, not here.

This repository only forwards the old https://consantoir.github.io/ links to the same page on the new site. Keep its name: GitHub serves that address only from a repository called `consantoir.github.io`.

- `paths.txt`: every address the old site had.
- `build.py`: writes a forwarding page for each one. A 404 page forwards anything else.
- `.github/workflows/publish.yml`: publishes those pages to the `retype` branch on every push to `main`.
