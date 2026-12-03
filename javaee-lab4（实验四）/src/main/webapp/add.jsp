<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="UTF-8"><title>新增非遗文创作品</title></head>
<body>
<h3>新增非遗文创作品</h3>
<c:if test="${not empty error}"><p style="color:#b00">${error}</p></c:if>
<form method="post" action="${pageContext.request.contextPath}/work/add">
  <p>作品名称：<input type="text" name="title" required></p>
  <p>非遗类别：<input type="text" name="category" required></p>
  <p>传承人/作者：<input type="text" name="artisan"></p>
  <p>价格（元）：<input type="text" name="price" required></p>
  <p>库存：<input type="text" name="stock" required></p>
  <p><button type="submit">保存</button>
     <a href="${pageContext.request.contextPath}/work/list">返回列表</a></p>
</form>
</body>
</html>
