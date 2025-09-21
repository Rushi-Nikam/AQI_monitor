import { MapContainer } from "react-leaflet";

import { MapProvider } from "./context/MapContext";
import { BrowserRouter } from "react-router-dom";
import Home from "./pages/Home";

function App() {
  return (
    <BrowserRouter>
      <MapProvider>
       <Home/>
      </MapProvider>
    </BrowserRouter>
  );
}

export default App;