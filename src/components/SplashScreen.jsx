import { useEffect } from "react";

import saylaniLogo from "../assets/saylani-logo.png"

function SplashScreen() {
 

  useEffect(() => {
    const timer = setTimeout(() => {
     window.location.href = "/login";
    }, 2600); 

    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className="splash-screen"
    >
      <img
        className="saylanilogo"
        src={saylaniLogo}
        alt="Saylani Logo"
      />
    </div>
  );
}

export default SplashScreen;
