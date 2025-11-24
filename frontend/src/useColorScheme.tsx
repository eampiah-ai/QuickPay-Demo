import { useState } from "react";

export default function useColorScheme() {
  var [darkMode, setDarkMode] = useState<boolean>(true);
  return [darkMode, setDarkMode];
}
