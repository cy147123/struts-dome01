package com.example.web;

import com.example.entity.CulturalProduct;
import com.example.service.ProductService;
import java.io.IOException;
import java.math.BigDecimal;
import java.sql.SQLException;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

// ProductAddServlet.java
@WebServlet("/product/add")
public class ProductAddServlet extends HttpServlet {
    private final ProductService productService = new ProductService();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        req.setCharacterEncoding("UTF-8");   // 必须在任何 getParameter 之前
        resp.setContentType("text/html;charset=UTF-8");
        try {
            CulturalProduct p = new CulturalProduct();
            p.setName(req.getParameter("name"));
            p.setCategory(req.getParameter("category"));
            p.setPrice(new BigDecimal(req.getParameter("price")));
            p.setStock(Integer.valueOf(req.getParameter("stock")));
            productService.add(p);
            resp.sendRedirect(req.getContextPath() + "/product/list");
        } catch (NumberFormatException e) {
            req.setAttribute("error", "价格或库存不是合法数字");
            req.getRequestDispatcher("/add.jsp").forward(req, resp);
        } catch (IllegalArgumentException | SQLException e) {
            req.setAttribute("error", "保存失败：" + e.getMessage());
            req.getRequestDispatcher("/add.jsp").forward(req, resp);
        }
    }
}
