import { createApp } from "./src/app.js";
import { config } from "./src/config.js";

createApp(config).listen(config.port, () => {
  console.log(`Invitation is running at http://localhost:${config.port}`);
});
