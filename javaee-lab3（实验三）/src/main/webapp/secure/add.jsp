<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<html>
<head><meta charset="UTF-8"><title>新增非遗文创商品</title></head>
<body>
<h3>新增商品</h3>
<c:if test="${not empty error}">
  <p style="color:#b00;"><c:out value="${error}"/></p>
</c:if>
<form method="post" action="${pageContext.request.contextPath}/secure/add">
  <p>商品名称：<input type="text" name="name" required></p>
  <p>非遗类别：<input type="text" name="category" required></p>
  <p>单价（元）：<input type="text" name="price" required></p>
  <p>库存：<input type="text" name="stock" required></p>
  <p><button type="submit">保存</button></p>
</form>
<p><a href="${pageContext.request.contextPath}/secure/list">返回列表</a></p>
</body>
</html>
