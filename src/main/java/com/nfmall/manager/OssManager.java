package com.nfmall.manager;

import com.nfmall.common.exception.BizException;
import com.nfmall.common.constant.ResultCode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Arrays;
import java.util.HashSet;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Set;
import java.util.UUID;

/**
 * 文件上传管理：默认本地磁盘存储，接口保持 OSS 风格，
 * 后续可替换为阿里云 OSS/MinIO 实现。
 */
@Slf4j
@Component
public class OssManager {

    @Value("${nfmall.upload.dir}")
    private String uploadDir;

    /** 允许的图片扩展名 */
    private static final Set<String> ALLOWED_EXT = new HashSet<>(
            Arrays.asList("jpg", "jpeg", "png", "gif", "webp"));

    private static final long MAX_SIZE = 10 * 1024 * 1024L;

    /**
     * 上传图片，返回可访问的相对 URL（如 /upload/2026/10/28/xxx.jpg）
     */
    public String uploadImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BizException(ResultCode.PARAM_ERROR.getCode(), "请选择要上传的文件");
        }
        if (file.getSize() > MAX_SIZE) {
            throw new BizException(ResultCode.PARAM_ERROR.getCode(), "文件不能超过10MB");
        }
        String original = file.getOriginalFilename();
        String ext = original == null || !original.contains(".")
                ? "" : original.substring(original.lastIndexOf('.') + 1).toLowerCase();
        if (!ALLOWED_EXT.contains(ext)) {
            throw new BizException(ResultCode.PARAM_ERROR.getCode(), "仅支持图片格式: " + ALLOWED_EXT);
        }
        String datePath = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy/MM/dd"));
        String fileName = UUID.randomUUID().toString().replace("-", "") + "." + ext;
        try {
            Path dir = Paths.get(uploadDir, datePath);
            Files.createDirectories(dir);
            Path target = dir.resolve(fileName);
            file.transferTo(target.toAbsolutePath().toFile());
            log.info("[OssManager] 文件上传成功: {}", target);
            return "/upload/" + datePath + "/" + fileName;
        } catch (IOException e) {
            log.error("[OssManager] 文件上传失败", e);
            throw new BizException("文件上传失败");
        }
    }
}
