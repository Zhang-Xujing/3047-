const express = require("express");
const app = express();
var router = express.Router();

// 解析 POST 表单的请求体
app.use(express.urlencoded({ extended: true }));

// 返回首页 HTML
router.get("/", function(req, res) {
    res.sendFile(__dirname + "/index.html");
});

// GET 表单的数据在 URL 查询字符串里
router.get("/booking", function(req, res) {
    console.log(req.query);
    res.json(req.query);
    console.log(res)
    console.log(req.json)
});

// POST 表单的数据在请求体里
router.post("/booking", function(req, res) {
    console.log(req.body);
    res.json(req.body);
});

app.use("/", router);
app.listen(3001);
