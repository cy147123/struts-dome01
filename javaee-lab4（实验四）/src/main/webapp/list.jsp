<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="UTF-8"><title>非遗文创作品列表</title></head>
<body>
<h3>非遗文创作品列表</h3>
<p><a href="${pageContext.request.contextPath}/add.jsp">新增作品</a></p>
<table border="1">
  <tr><th>序号</th><th>作品名称</th><th>非遗类别</th><th>传承人/作者</th><th>价格（元）</th><th>库存</th></tr>
  <c:forEach var="w" items="${works}" varStatus="s">
    <tr>
      <td>${s.count}</td>
      <td><c:out value="${w.title}"/></td>
      <td><c:out value="${w.category}"/></td>
      <td><c:out value="${w.artisan}"/></td>
      <td><fmt:formatNumber value="${w.price}" pattern="0.00"/></td>
      <td><c:out value="${w.stock}"/></td>
    </tr>
  </c:forEach>
</table>
<c:if test="${empty works}"><p>暂无作品数据。</p></c:if>
</body>
</html>
