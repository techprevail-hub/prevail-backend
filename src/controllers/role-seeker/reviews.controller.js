import supabase from "../../services/supabaseClient.js";

export const submitReview = async (req, res) => {
  try {
    const seekerId = req.user?.id || req.user?.userId || req.user?.user?.id;
    const { sessionId, coachId, rating, reviewText } = req.body;

    if (!seekerId) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    if (!sessionId || !coachId || !rating) {
      return res.status(400).json({ success: false, message: "Session ID, Coach ID, and Rating are required." });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5." });
    }

    // 1. Check if a review already exists for this session
    const { data: existingReview } = await supabase
      .from("coach_reviews")
      .select("id")
      .eq("session_id", sessionId)
      .eq("seeker_id", seekerId)
      .single();

    if (existingReview) {
      return res.status(400).json({ success: false, message: "You have already reviewed this session." });
    }

    // 2. Insert the new review
    const { data: newReview, error: insertError } = await supabase
      .from("coach_reviews")
      .insert([
        {
          session_id: sessionId,
          coach_id: coachId,
          seeker_id: seekerId,
          rating: Number(rating),
          review_text: reviewText || "",
        },
      ])
      .select()
      .single();

    if (insertError) {
      throw new Error(insertError.message);
    }

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      data: newReview,
    });
  } catch (error) {
    console.error("Submit review error:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to submit review",
    });
  }
};