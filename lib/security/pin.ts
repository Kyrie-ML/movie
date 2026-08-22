import "server-only";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export function hashPin(pin:string){const salt=randomBytes(16);const digest=scryptSync(pin,salt,32);return `scrypt:${salt.toString("hex")}:${digest.toString("hex")}`}
export function verifyPin(pin:string,stored:string){const [algorithm,saltHex,digestHex]=stored.split(":");if(algorithm!=="scrypt"||!saltHex||!digestHex)return false;const expected=Buffer.from(digestHex,"hex");const actual=scryptSync(pin,Buffer.from(saltHex,"hex"),expected.length);return timingSafeEqual(actual,expected)}
