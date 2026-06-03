import { useEffect, useState } from "react";

import { getTodayData } from "../../services/storage";


function Popup() {
  const [data, setData] = useState([]);

 useEffect(() => {
  const fetchTab = async () => {
    const today = await getTodayData();

    if (today) {
      setData(today);
    }
  };

  fetchTab();
}, []);

  return (
    <div>
      {
        data.map((element,  index)=>(
          <p key={index}> Website : {element.domain}   timeSpent : {element.seconds}  </p>
        ))
      }
    </div>
  );
}

export default Popup;