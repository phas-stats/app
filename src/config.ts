import * as dotenv from "dotenv";
import * as path from "path";
import { envSchema } from "./schemas";

dotenv.config({ path: path.resolve(__dirname, "../.env") });
const envValidation = envSchema.parse(process.env);
export const config = envValidation;

