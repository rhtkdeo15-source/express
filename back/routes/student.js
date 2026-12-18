const express = require('express');
const router = express.Router();

let connection;
router.setConnection = (conn) => {
    connection = conn;
}

// =================== STUDENT 시작 =======================
router.get('/', async (req, res) => {
  const { keyword, searchOption } = req.query;
  console.log(searchOption);
  try {
    let query = `
      SELECT *
      FROM STUDENT
      WHERE 1=1
    `
    // WHERE STU_NAME LIKE '%' || '${keyword}' || '%'
    if(searchOption == "stuNo"){
      query += ` AND STU_NO LIKE '%' || '${keyword}' || '%'`
    } else if(searchOption == "stuName"){
      query += ` AND STU_NAME LIKE '%' || '${keyword}' || '%'`
    } else {
      query += ` AND (STU_NO LIKE '%' || '${keyword}' || '%' 
                      OR STU_NAME LIKE '%' || '${keyword}' || '%')`
    }
    // console.log(query);
    const result = await connection.execute(query);
    const columnNames = result.metaData.map(column => column.name);
    // 쿼리 결과를 JSON 형태로 변환
    const rows = result.rows.map(row => {
      // 각 행의 데이터를 컬럼명에 맞게 매핑하여 JSON 객체로 변환
      const obj = {};
      columnNames.forEach((columnName, index) => {
        obj[columnName] = row[index];
      });
      return obj;
    });

    res.json({
        result : "success",
        list : rows
    });
  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  }
});

router.get('/:stuNo', async (req, res) => {
  const { stuNo } = req.params;
  try {
    let query = `
        SELECT 
            STU_NO AS "stuNo",
            STU_NAME AS "stuName",
            STU_DEPT AS "stuDept",
            STU_GRADE AS "stuGrade",
            S.*
        FROM STUDENT S WHERE STU_NO = '${stuNo}'
    `;
    console.log(query);

    const result = await connection.execute(query);
    const columnNames = result.metaData.map(column => column.name);

    // 쿼리 결과를 JSON 형태로 변환
    const rows = result.rows.map(row => {
      // 각 행의 데이터를 컬럼명에 맞게 매핑하여 JSON 객체로 변환
      const obj = {};
      columnNames.forEach((columnName, index) => {
        obj[columnName] = row[index];
      });
      return obj;
    });


    res.json({
        result : "success",
        info : rows[0] // {}
    }); // [{}]
  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  }
});

router.delete('/:stuNo', async (req, res) => {
  const { stuNo } = req.params;

  try {
    await connection.execute(
      `DELETE FROM STUDENT WHERE STU_NO = :stuNo`,
      [stuNo],
      { autoCommit: true }
    );
    res.json({
        result : "success"
    });
  } catch (error) {
    console.error('Error executing delete', error);
    res.status(500).send('Error executing delete');
  }
});

router.post('/', async (req, res) => {
    console.log(req.body);
  const { stuNo, stuName, stuDept, stuGrade } = req.body;

  try {
    await connection.execute(
      `INSERT INTO STUDENT(STU_NO, STU_NAME, STU_DEPT, STU_GRADE) VALUES(:stuNo, :stuName, :stuDept, :stuGrade)`,
      [stuNo, stuName, stuDept, stuGrade],
      { autoCommit: true }
    );
    res.json({
        result : "success"
    });
  } catch (error) {
    console.error('Error executing delete', error);
    res.status(500).send('Error executing delete');
  }
});

router.put('/:stuNo', async (req, res) => {
  const { stuNo } = req.params;
  const { stuName, stuDept, stuGrade } = req.body;

  try {
    await connection.execute(
      `
        UPDATE STUDENT SET 
            STU_NAME = :stuName, 
            STU_DEPT = :stuDept, 
            STU_GRADE = :stuGrade
        WHERE STU_NO = :stuNo
      `,
      [stuName, stuDept, stuGrade, stuNo],
      { autoCommit: true }
    );
    res.json({
        result : "success"
    });
  } catch (error) {
    console.error('Error executing delete', error);
    res.status(500).send('Error executing delete');
  }
});

// =================== STUDENT 끝 =======================


module.exports = router;