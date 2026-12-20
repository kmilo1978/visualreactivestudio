if (new URLSearchParams(location.search).has("classic"))
  void import("./main.tsx");
else void import("./studio.tsx");
