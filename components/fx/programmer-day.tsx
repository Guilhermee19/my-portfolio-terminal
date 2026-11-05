"use client";

import BinaryRain from "./binary-rain";
import { useDecryptText } from "./use-decrypt-text";

export default function ProgrammerDay() {
  useDecryptText();
  return <BinaryRain />;
}
