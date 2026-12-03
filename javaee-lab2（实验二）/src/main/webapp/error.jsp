<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<html>
<head><meta charset="UTF-8"><title>出错了</title></head>
<body>
<h3>操作失败</h3>
<p style="color:#b00;"><%= request.getAttribute("error") %></p>
<p><a href="<%= request.getContextPath() %>/product/list">返回列表</a></p>
</body>
</html>
