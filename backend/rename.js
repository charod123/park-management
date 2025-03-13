const fs = require("fs");
const path = require("path");

const reader = (async () => {
  const directoryPath = path.join(
    __dirname,
    "../web/src/renderer/src/assets/images/iconMap/iconMarker/iconStation"
  );
  const listfile = await fs.promises.readdir(directoryPath);
  try {
    for (let i = 0; i < listfile.length; i++) {
      const file = listfile[i];

      const oldPath = path.join(directoryPath, file);
      const newPath = path.join(directoryPath, `station-${i + 1}.png`);

      await fs.promises.rename(oldPath, newPath);
      console.log(`Renamed ${file} to new_${file}`);
    }
  } catch (err) {
    console.error("Error occurred:", err);
  }
})();
