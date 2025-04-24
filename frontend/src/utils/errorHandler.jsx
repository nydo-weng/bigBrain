const errorHandler = (err, msg = "") => {
  if (err.response) {
    console.error(`🗄️ Backend err ${err.status}: ${err.response.data.error}`);
  } else if (err.request) {
    console.error(`⛓️‍💥 No response: ${err.request}`);
  } else {
    console.error(`🖥️ Frontend err: ${err.message} || ${err}`);
  }
  console.error(msg);
};

export default errorHandler;
