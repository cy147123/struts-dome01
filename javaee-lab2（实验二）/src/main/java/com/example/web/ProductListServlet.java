package com.example.web;

import com.example.entity.CulturalProduct;
import com.example.service.ProductService;
import java.io.IOException;
import java.util.List;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

// ProductListServlet.java
@WebServlet("/product/list")
public class ProductListServlet extends HttpServlet {
    private final ProductService productService = new ProductService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        try {
            List<CulturalProduct> products = productService.listAll();
            req.setAttribute("products", products);
            req.getRequestDispatcher("/list.jsp").forward(req, resp);
        } catch (Exception e) {
            req.setAttribute("error", "查询列表失败：" + e.getMessage());
            req.getRequestDispatcher("/error.jsp").forward(req, resp);
        }
    }
}
