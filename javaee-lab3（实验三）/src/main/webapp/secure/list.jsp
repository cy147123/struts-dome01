<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<html>
<head><meta charset="UTF-8"><title>非遗文创商品</title></head>
<body>
<h3>非遗文创商品列表</h3>
<c:if test="${not empty sessionScope.loginUser}">
  欢迎，<c:out value="${sessionScope.loginUser}"/>
  <a href="${pageContext.request.contextPath}/logout">注销</a>
</c:if>
<table border="1" cellpadding="6" cellspacing="0">
<tr><th>序号</th><th>名称</th><th>类别</th><th>价格</th><th>库存</th></tr>
<c:if test="${empty products}">
  <tr><td colspan="5">暂无商品数据</td></tr>
</c:if>
<c:forEach items="${products}" var="p" varStatus="st">
  <tr>
    <td>${st.count}</td>
    <td><c:out value="${p.name}"/></td>
    <td><c:out value="${p.category}"/></td>
    <td><fmt:formatNumber value="${p.price}" pattern="0.00"/></td>
    <td>${p.stock}</td>
  </tr>
</c:forEach>
</table>
<p><a href="${pageContext.request.contextPath}/secure/add.jsp">新增商品</a></p>
</body>
</html>
