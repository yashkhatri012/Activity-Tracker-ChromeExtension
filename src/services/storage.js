export const getTodayData = async () => {
  const today = new Date().toISOString().split("T")[0];

  const result = await chrome.storage.local.get(["activityData"]);

  const object = result.activityData?.[today];

  if (!object) return [];

  const arr = Object.entries(object).map(([domain, seconds]) => ({
    domain,
    seconds,
  }));

  arr.sort((a, b) => b.seconds - a.seconds);

  return arr;
};