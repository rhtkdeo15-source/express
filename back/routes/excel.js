const express = require('express');
const ExcelJS = require("exceljs");
const router = express.Router();

let connection;
router.setConnection = (conn) => {
    connection = conn;
}

router.get('/student', async (req, res) => {
  const { } = req.query;
  try {
    let query = `SELECT * FROM STUDENT`
    // console.log(query);
    const result = await connection.execute(query);
    const columnNames = result.metaData.map(column => column.name);
    // 쿼리 결과를 JSON 형태로 변환
    let rows = result.rows.map(row => {
      // 각 행의 데이터를 컬럼명에 맞게 매핑하여 JSON 객체로 변환
      const obj = {};
      columnNames.forEach((columnName, index) => {
        obj[columnName] = row[index];
      });
      return obj;
    });
    console.log(result)
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("학생관리");
    sheet.addRow(columnNames);
    sheet.addRows(rows);
    await workbook.xlsx.writeFile("student.xlsx");

    res.json({
        result : "success",
        list : rows
    });
  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  }
});

router.get('/', async (req, res) => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("회원관리");
    // sheet.getCell("A1").value = "아이디";
    // sheet.getCell("B1").value = "이름";
    // sheet.getCell("C1").value = "나이";

    // sheet.getCell("A2").value = "test123";
    // sheet.getCell("B2").value = "홍길동";
    // sheet.getCell("C2").value = 30;
    sheet.mergeCells("A1:C1");
    sheet.getCell("A1").value = "학생정보"
    sheet.getCell("A1").alignment = {
        horizontal : "center",
        vertical : "middle"
    }

    sheet.addRow(["아이디", "이름", "나이"]);
    sheet.addRow(["hong", "홍길동", 30]);
    sheet.addRow(["kim", "철수킴", 25]);

    let users = [
        ["park", "뽝영희", 20],
        ["lee", "이재용", 35]
    ]
    sheet.addRows(users);

    let cell_a1 = sheet.getCell("A1");
    cell_a1.font = {
        bold : true,
        size : 20,
        color : {argb : "EEEEEEEE"}
    };
    cell_a1.fill = {
        type : "pattern",
        pattern : "darkTrellis",
        fgColor : {argb : "22222222"}
    }

    await workbook.xlsx.writeFile("test.xlsx");
    res.send("Hello");
});

module.exports = router;