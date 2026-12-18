
const express = require('express');
const router = express.Router();
const bcrypt = require("bcrypt");
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const limiter = require('../middleware/rate-limit');

let connection;

router.setConnection = (conn) => {
    connection = conn;
};

const saltRounds = 10;

// =================================
// 파일 업로드 설정
// =================================

const uploadPath = path.join(__dirname, '../uploads');

// uploads 폴더가 없으면 생성
if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }

});

const upload = multer({ storage });


// =================================
// 파일 업로드
// =================================

router.post('/upload', upload.single('file'), async (req, res) => {

    try {

        console.log("파일 정보:", req.file);
        console.log("추가 데이터:", req.body);

        if (!req.file) {
            return res.status(400).json({
                result: "fail",
                message: "파일이 없습니다."
            });
        }

        res.json({
            result: "success",
            message: "업로드 완료!",
            filename: req.file.filename,
            originalname: req.file.originalname,
            destination: req.file.destination
        });

    } catch(err) {

        console.log("에러 발생!", err);

        res.status(500).json({
            result: "fail",
            message: "Server Error"
        });

    }

});


// =================================
// 로그인
// =================================

router.post('/login', limiter(5, 60000), async (req, res) => {

    const { userId, pwd } = req.body;

    try {

        let query = `SELECT * FROM TBL_USER WHERE USERID = '${userId}'`;

        const result = await connection.execute(query);

        const columnNames = result.metaData.map(column => column.name);

        const rows = result.rows.map(row => {

            const obj = {};

            columnNames.forEach((columnName, index) => {
                obj[columnName] = row[index];
            });

            return obj;

        });

        let message = "";
        let loginResult = false;

        if (rows.length > 0) {

            let match = await bcrypt.compare(pwd, rows[0].PWD);

            if (match) {
                message = rows[0].NAME + "님 환영합니다!";
                loginResult = true;
            } else {
                message = "비밀번호를 확인해주세요.";
            }

        } else {

            message = "아이디를 확인해주세요";

        }

        res.json({
            result: loginResult,
            message: message
        });

    } catch (error) {

        console.error('Error executing query', error);
        res.status(500).send('Error executing query');

    }

});


// =================================
// 회원가입
// =================================

router.post('/join', async (req, res) => {

    const { userId, pwd, userName, gender } = req.body;

    try {

        const hashPwd = await bcrypt.hash(pwd, saltRounds);

        await connection.execute(

            `INSERT INTO TBL_USER(USERID, PWD, NAME, GENDER, STATUS)
             VALUES(:userId, :hashPwd, :userName, :gender, 'C')`,

            [userId, hashPwd, userName, gender],

            { autoCommit: true }

        );

        res.json({
            result: "success"
        });

    } catch (error) {

        console.error('Error executing insert', error);
        res.status(500).send('Error executing insert');

    }

});


// =================================
// 아이디 중복체크
// =================================

router.get('/check', async (req, res) => {

    const { userId } = req.query;

    try {

        let query = `SELECT * FROM TBL_USER WHERE USERID = '${userId}'`;

        const result = await connection.execute(query);

        const columnNames = result.metaData.map(column => column.name);

        const rows = result.rows.map(row => {

            const obj = {};

            columnNames.forEach((columnName, index) => {
                obj[columnName] = row[index];
            });

            return obj;

        });

        let message = "";
        let checkResult = false;

        if (rows.length > 0) {

            message = "이미 사용중인 아이디";

        } else {

            message = "사용 가능한 아이디";
            checkResult = true;

        }

        res.json({
            result: checkResult,
            message: message
        });

    } catch (error) {

        console.error('Error executing query', error);
        res.status(500).send('Error executing query');

    }

});

module.exports = router;
