
export const saveTime = async (domain, seconds) => {
  const result = await chrome.storage.local.get(["activityData"]);

  const activityData = result.activityData || {};

  const today = new Date().toISOString().split("T")[0];

  if (!activityData[today]) {
    activityData[today] = {};
  }

  if (!activityData[today][domain]) {
    activityData[today][domain] = 0;
  }

  activityData[today][domain] += seconds;

  await chrome.storage.local.set({
    activityData,
  });
};


let currentDomain = null;
let startTime = Date.now();
let currentTabId = null;

(async () => {
  const tabs = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });

  const tab = tabs[0];

  if (!tab?.url || !tab.url.startsWith("http")) return;

  currentDomain = new URL(tab.url).hostname;
  currentTabId = tab.id;
  startTime = Date.now();

  console.log("Initialized:", currentDomain);
})();





//detects leaving/returning to Chrome
chrome.windows.onFocusChanged.addListener( async (windowId) => {
  console.log("Focus changed:", windowId);

  if( windowId === chrome.windows.WINDOW_ID_NONE){
    const now = Date.now();
    const timeSpent = Math.floor((now - startTime) / 1000);

    await saveTime(currentDomain, timeSpent);
    console.log("Saved on focus loss");
    currentDomain = null;
    currentTabId = null;
    startTime= null;
  }

  if (windowId !== chrome.windows.WINDOW_ID_NONE) {
    const tabs = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    }); 

    const tab = tabs[0];
    
    const domain = new URL(tab.url).hostname;
   
    currentDomain = domain;
    currentTabId = tab.id;
    startTime = Date.now();
    
  }
    
});


// Whenever the user switches to another tab, run this function
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  
  currentTabId= activeInfo.tabId;
  const tab = await chrome.tabs.get(activeInfo.tabId);

  if (!tab.url || !tab.url.startsWith("http")) return;

  const domain = new URL(tab.url).hostname;

  const now = Date.now();

  if (currentDomain) {
    const timeSpent = Math.floor((now - startTime) / 1000);

    console.log(
      `${currentDomain} -> ${timeSpent} seconds`
    );

    await saveTime(currentDomain, timeSpent);
  }

  currentDomain = domain;
  startTime = now;

  console.log("Current:", currentDomain);
});


chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (tabId !== currentTabId || !tab.url.startsWith("http")) return;
  if (!changeInfo.url) return;

  const domain = new URL(changeInfo.url).hostname;

  const now = Date.now();

  if (currentDomain) {
    const timeSpent = Math.floor((now - startTime) / 1000);

    console.log(`${currentDomain} -> ${timeSpent} seconds`);

    await saveTime(currentDomain, timeSpent);
  }

  currentDomain = domain;
  startTime = now;
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  if(currentTabId !== tabId) return;


  
  
  const now = Date.now();

  if (currentDomain) {
    const timeSpent = Math.floor((now - startTime) / 1000);

    

    await  saveTime(currentDomain, timeSpent);
  }

  currentDomain = null;
  startTime = null;
  currentTabId= null;

  
});