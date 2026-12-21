for (const name of ["LICENSE", "THIRD_PARTY_NOTICES.md", "LICENSE_AUDIT.md", "FRACTR_LICENSE.txt"])
  require("node:fs").copyFileSync(name, "dist/" + name);

