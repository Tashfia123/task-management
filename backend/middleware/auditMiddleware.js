import AuditLog from "../models/AuditLog.js";

export const auditLog = (action, resource) => {
  return async (req, res, next) => {
    const originalSend = res.send;
    
    res.send = function(data) {
      // Log the action after the response is sent
      if (res.statusCode < 400) { // Only log successful operations
        const auditData = {
          userId: req.user?._id,
          action,
          resource,
          resourceId: req.params?.id || req.body?.id,
          details: {
            method: req.method,
            url: req.originalUrl,
            body: action === 'CREATE' || action === 'UPDATE' ? req.body : undefined,
          },
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.get('User-Agent'),
        };

        // Don't await to avoid blocking the response
        AuditLog.create(auditData).catch(console.error);
      }
      
      originalSend.call(this, data);
    };
    
    next();
  };
};
