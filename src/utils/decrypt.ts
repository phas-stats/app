import * as crypto from "crypto";
import { Buffer } from "buffer";
import { config } from "../config";
import logger from "./logger";
import { AppError, HttpCode } from "../types";

export function decryptSaveFile(data: Buffer): any {
  if (!data || data.byteLength < 16) {
    throw new AppError("Invalid or empty file data", HttpCode.BAD_REQUEST);
  }
  const hash = config.ENCRYPTION_HASH;

  if (!hash) {
    logger.crit("Encryption hash was not provided for save files decryption")
    throw new AppError(
      "This function is currently unavailable",
      HttpCode.INTERNAL_SERVER_ERROR
    );
  }
  try {
    const iv = Buffer.from(data.slice(0, 16));
    const decipher = crypto.createDecipheriv(
      "aes-128-cbc",
      crypto.pbkdf2Sync(hash, iv, 100, 16, "sha1"),
      iv
    );

    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(data.slice(16))),
      decipher.final(),
    ]);

    const decodedText = new TextDecoder().decode(decrypted);
    
    // Fix the malformed JSON by quoting all numeric keys
    const fixedJson = decodedText.replace(/"value"\s*:\s*{([^}]*)}/g, (match, inner) => {
      // Quote all numeric keys in the dictionary value
      const fixedInner = inner.replace(/(\d+):/g, '"$1":');
      return `"value": {${fixedInner}}`;
    });
    
    return JSON.parse(fixedJson);
  } catch (e) {
    logger.warn(`An error occurred while decrypting a save file: ${e instanceof Error ?  e.message : null}`)
    throw new AppError(
      "Make sure you're using the correct file",
      HttpCode.BAD_REQUEST
    );
  }
}