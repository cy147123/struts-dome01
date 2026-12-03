<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<html>
<head><meta charset="UTF-8"><title>登录</title></head>
<body>
<h3>后台登录</h3>
<c:if test="${not empty error}">
  <p style="color:#b00;"><c:out value="${error}"/></p>
</c:if>
<c:if test="${param.need == 'login'}">
  <p style="color:#b00;">请先登录后再访问受保护资源。</p>
</c:if>
<c:if test="${param.logout == '1'}">
  <p style="color:#080;">已注销，会话已失效。</p>
</c:if>
<form method="post" action="${pageContext.request.contextPath}/login">
  <p>用户名：<input type="text" name="username" required></p>
  <p>密码：<input type="password" name="password" required></p>
  <p><button type="submit">登录</button></p>
</form>
</body>
</html>
