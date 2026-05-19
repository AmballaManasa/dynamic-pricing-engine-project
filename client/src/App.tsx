import { useState } from "react";

import Login from "./pages/Login";
import Register from "./pages/Register";

function App() {

  const [showRegister, setShowRegister] = useState(false);

  return (
    <>
      {
        showRegister
          ? <Register setShowRegister={setShowRegister} />
          : <Login setShowRegister={setShowRegister} />
      }
    </>
  );
}

export default App;