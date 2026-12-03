export const developmentPreview = {
  fileTree: [
    {
      name: "generated-store",
      type: "directory",
      children: [
        {
          name: "client",
          type: "directory",
          children: [
            {
              name: "src",
              type: "directory",
              children: [
                { name: "components", type: "directory", children: [] },
                { name: "pages", type: "directory", children: [] },
                { name: "App.jsx", type: "file" },
                { name: "main.jsx", type: "file" },
              ],
            },
            { name: "package.json", type: "file" },
          ],
        },
        {
          name: "server",
          type: "directory",
          children: [
            { name: "config", type: "directory", children: [] },
            { name: "models", type: "directory", children: [] },
            { name: "routes", type: "directory", children: [] },
            { name: "server.js", type: "file" },
            { name: "package.json", type: "file" },
          ],
        },
        { name: ".env.example", type: "file" },
        { name: "README.md", type: "file" },
      ],
    },
  ],
  envKeys: ["MONGODB_URI", "JWT_SECRET", "CLIENT_URL"],
  source: "development-fixture",
};
