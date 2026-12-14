# Things to clean up

Small, known, not urgent. Each line should say what it is and what would make it go away.

- A vault entry named "RED INK signing key" was created while getting the release key accepted, and
  is not used by anything. The entry that matters is "RED INK release keystore", which holds the
  password for `redink-release.jks`. Delete the unused one when someone is next in the vault.
- The signing keystore itself lives outside the repository, at `redink-release.jks` in the build
  folder, and is ignored by git. It is not backed up anywhere else.
