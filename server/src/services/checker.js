const monitor = require('../models/monitor');
const check_res = require('../models/check_result');

async function check_monitor(mon) {
  const start = Date.now();
  let result;
  try {
    const res = await fetch(
      mon.url, { //sending request to that url ex: https://www.google.com
        signal: AbortSignal.timeout(10000), redirect: 'follow' // must give result within 10sec
      }
    );

    result = { //if res generate no response error
      status: res.ok ? "up" : "down", 
      status_code: res.status, 
      resp_time_ms: Date.now() - start  //gives time taken by mon.url to response
    };
  } catch (err) { //if we get response error 
    result = {
      status: "down",
      resp_time_ms: Date.now() - start,
      error: err.name === "Timeout Error" ? "Timed out after 10s" : (err.cause?.code || err.message),
    };
  }

  const check = await check_res.create({ monitor: mon._id, ...result }); //adding new checked result in checkresult document

  await monitor.findByIdAndUpdate(mon._id, { //updating that particular monitor
    last_status: result.status,
    last_checked_at: check.checked_at,
    last_resp_time_ms: result.resp_time_ms,
  });

  return check;//check contains the status data of the above check_res.create() function
}

module.exports = { check_monitor };