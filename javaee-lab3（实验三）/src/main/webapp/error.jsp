<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<html>
<head><meta charset="UTF-8"><title>出错了</title></head>
<body>
<h3>操作失败</h3>
<p style="color:#b00;"><c:out value="${error}"/></p>
<p><a href="${pageContext.request.contextPath}/secure/list">返回列表</a></p>
</body>
</html>
