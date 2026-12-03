<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<html>
<head><meta charset="UTF-8"><title>新增非遗文创商品</title></head>
<body>
<h3>新增商品</h3>
<%
String error = (String) request.getAttribute("error");
if (error != null) {
%>
<p style="color:#b00;"><%= error %></p>
<%
}
%>
<form method="post" action="<%= request.getContextPath() %>/product/add">
  <p>商品名称：<input type="text" name="name" required></p>
  <p>非遗类别：<input type="text" name="category" required></p>
  <p>单价（元）：<input type="text" name="price" required></p>
  <p>库存：<input type="text" name="stock" required></p>
  <p><button type="submit">保存</button></p>
</form>
<p><a href="<%= request.getContextPath() %>/product/list">返回列表</a></p>
</body>
</html>
