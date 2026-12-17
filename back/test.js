// npm

const figlet = require('figlet');

figlet.text(
  "Boo!",
  {
    font: "The Edge",
    horizontalLayout: "default",
    verticalLayout: "default",
    width: 80,
    whitespaceBreak: true,
  },
  function (err, data) {
    if (err) {
      console.log("Something went wrong...");
      console.dir(err);
      return;
    }
    console.log(figlet.fontsSync().join("\n"));
    console.log(data);
  }
);