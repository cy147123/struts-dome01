<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <title>实验一 javaee-lab1</title>
</head>
<body>
<h2>实验一：Java EE 8 开发环境搭建与 Servlet 基础</h2>
<ul>
    <li><a href="${pageContext.request.contextPath}/hello">访问 /hello（不带参数）</a></li>
    <li><a href="${pageContext.request.contextPath}/hello?name=张三">访问 /hello?name=张三</a></li>
</ul>
<p>本页面仅用于确认上下文部署成功，核心功能见 HelloServlet。</p>
</body>
</html>
