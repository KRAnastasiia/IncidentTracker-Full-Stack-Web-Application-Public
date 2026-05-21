import app from "./src/app.js";
import { PORT, HOST } from "./src/config.js";

app.listen(PORT, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});