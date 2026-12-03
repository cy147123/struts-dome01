<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ page import="java.util.List, com.example.entity.CulturalProduct" %>
<html>
<head><meta charset="UTF-8"><title>非遗文创商品</title></head>
<body>
<h3>商品列表</h3>
<table border="1" cellpadding="6" cellspacing="0">
<tr><th>ID</th><th>名称</th><th>类别</th><th>价格</th><th>库存</th></tr>
<%
List<CulturalProduct> products =
    (List<CulturalProduct>) request.getAttribute("products");
if (products == null || products.isEmpty()) {
%>
<tr><td colspan="5">暂无商品数据</td></tr>
<%
} else {
    for (CulturalProduct p : products) {
%>
<tr>
  <td><%= p.getId() %></td>
  <td><%= p.getName() %></td>
  <td><%= p.getCategory() %></td>
  <td><%= p.getPrice() %></td>
  <td><%= p.getStock() %></td>
</tr>
<%
    }
}
%>
</table>
<p><a href="<%= request.getContextPath() %>/add.jsp">新增商品</a></p>
</body>
</html>
