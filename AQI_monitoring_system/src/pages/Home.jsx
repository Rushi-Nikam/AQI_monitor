import AqiCircles from "../components/AQI/AqiCircles";
import Gases from "../components/Gas/Gases";
import Leafletmap from "../components/Map/LeafletMap";
import AQIGraph from "../components/Info/AQIGraph";
import Leafdata from "../components/Map/Leafdata";


function Home() {
  return (
    <div className="mx-auto w-full max-w-[1600px] px-2 sm:px-4 md:px-8">
      {/* Map as background with AQI Circle overlay */}
      <div className="lg:h-[80vh] md:h-[70vh] mb-10">
        <Leafdata/>
      </div>

      {/* AQI Circles + Gases in flex container */}
      <div className="flex flex-col lg:flex-row justify-center items-start   gap-6 mb-10">
        {/* Gases takes 60% on large screens, full width on mobile */}
        <div className="w-full lg:w-3/5 flex justify-center items-center text-center">
          <Gases />
        </div>

        {/* AQI Circle takes 40% on large screens, full width on mobile */}
        <div className="w-full lg:w-2/5 flex justify-center">
          <AqiCircles location={"pune"} />
        </div>
      </div>

      <div className="mb-10">
        <AQIGraph />
      </div>
    <div>
      </div> 
    </div>
  );
}

export default Home;
